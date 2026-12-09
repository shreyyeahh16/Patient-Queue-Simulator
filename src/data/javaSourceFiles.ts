export interface JavaSourceFile {
  id: string;
  fileName: string;
  className: string;
  oopConcept: string;
  summary: string;
  code: string;
}

export const JAVA_SOURCE_FILES: JavaSourceFile[] = [
  {
    id: 'patient',
    fileName: 'Patient.java',
    className: 'Patient',
    oopConcept: 'Abstraction & Encapsulation',
    summary:
      'Abstract base class encapsulating tokenNumber, validated name, and arrivalSequence while declaring polymorphic priority contracts.',
    code: `public abstract class Patient {
    private final int tokenNumber;
    private String name;
    private final long arrivalSequence;

    public Patient(int tokenNumber, String name, long arrivalSequence) throws InvalidPatientException {
        this.tokenNumber = tokenNumber;
        this.arrivalSequence = arrivalSequence;
        setName(name);
    }

    public int getTokenNumber() {
        return tokenNumber;
    }

    public String getFormattedToken() {
        return "#" + tokenNumber;
    }

    public String getName() {
        return name;
    }

    public long getArrivalSequence() {
        return arrivalSequence;
    }

    public final void setName(String name) throws InvalidPatientException {
        if (name == null || name.trim().isEmpty()) {
            throw new InvalidPatientException("Patient name cannot be blank. Please enter a valid name.");
        }
        this.name = name.trim();
    }

    // Polymorphic priority contract implemented by subclasses
    public abstract int getPriorityWeight();

    public abstract String getPriorityLabel();

    @Override
    public String toString() {
        return String.format("Token #%d | %s | Priority: %s | Arrival: #%d",
                tokenNumber, name, getPriorityLabel(), arrivalSequence);
    }
}`,
  },
  {
    id: 'normal-patient',
    fileName: 'NormalPatient.java',
    className: 'NormalPatient',
    oopConcept: 'Inheritance & Polymorphism',
    summary:
      'Concrete Patient subclass for standard outpatient consultations with priority weight 2.',
    code: `public class NormalPatient extends Patient {

    public NormalPatient(int tokenNumber, String name, long arrivalSequence) throws InvalidPatientException {
        super(tokenNumber, name, arrivalSequence);
    }

    @Override
    public int getPriorityWeight() {
        return 2;
    }

    @Override
    public String getPriorityLabel() {
        return "Normal";
    }
}`,
  },
  {
    id: 'emergency-patient',
    fileName: 'EmergencyPatient.java',
    className: 'EmergencyPatient',
    oopConcept: 'Inheritance & Polymorphism',
    summary:
      'Concrete Patient subclass for critical triage cases with priority weight 1, preempting NormalPatient entries while preserving FIFO order.',
    code: `public class EmergencyPatient extends Patient {

    public EmergencyPatient(int tokenNumber, String name, long arrivalSequence) throws InvalidPatientException {
        super(tokenNumber, name, arrivalSequence);
    }

    @Override
    public int getPriorityWeight() {
        return 1;
    }

    @Override
    public String getPriorityLabel() {
        return "Emergency";
    }
}`,
  },
  {
    id: 'patient-queue',
    fileName: 'PatientQueue.java',
    className: 'PatientQueue',
    oopConcept: 'PriorityQueue Data Structure',
    summary:
      'Manages waiting Patient instances ordered by getPriorityWeight() ascending, then getArrivalSequence() ascending for FIFO tie-breaking.',
    code: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

public class PatientQueue {
    private static final Comparator<Patient> TRIAGE_COMPARATOR = (p1, p2) -> {
        int priorityCompare = Integer.compare(p1.getPriorityWeight(), p2.getPriorityWeight());
        if (priorityCompare != 0) {
            return priorityCompare;
        }
        return Long.compare(p1.getArrivalSequence(), p2.getArrivalSequence());
    };

    private final PriorityQueue<Patient> queue;

    public PatientQueue() {
        this.queue = new PriorityQueue<>(TRIAGE_COMPARATOR);
    }

    public void addPatient(Patient patient) {
        if (patient != null) {
            queue.offer(patient);
        }
    }

    public Patient peekNextPatient() throws EmptyQueueException {
        if (queue.isEmpty()) {
            throw new EmptyQueueException("No patients are currently waiting in the triage queue.");
        }
        return queue.peek();
    }

    public Patient callNextPatient() throws EmptyQueueException {
        if (queue.isEmpty()) {
            throw new EmptyQueueException("Cannot call next patient because the waiting queue is empty.");
        }
        return queue.poll();
    }

    public List<Patient> getWaitingPatients() {
        List<Patient> ordered = new ArrayList<>(queue);
        ordered.sort(TRIAGE_COMPARATOR);
        return ordered;
    }

    public boolean isEmpty() {
        return queue.isEmpty();
    }

    public int size() {
        return queue.size();
    }

    public void clear() {
        queue.clear();
    }
}`,
  },
  {
    id: 'hospital-management',
    fileName: 'HospitalManagement.java',
    className: 'HospitalManagement',
    oopConcept: 'Service Coordination & Token Generation',
    summary:
      'Generates sequential tokens starting at 101 and orchestrates patient registration, queue inspection, and consultation dispatch.',
    code: `import java.util.List;

public class HospitalManagement {
    public static final int INITIAL_TOKEN_NUMBER = 101;

    private final PatientQueue patientQueue;
    private int nextTokenNumber;
    private long arrivalSequenceCounter;
    private Patient currentConsultation;

    public HospitalManagement() {
        this.patientQueue = new PatientQueue();
        this.nextTokenNumber = INITIAL_TOKEN_NUMBER;
        this.arrivalSequenceCounter = 0;
        this.currentConsultation = null;
    }

    public Patient registerPatient(String name, boolean isEmergency) throws InvalidPatientException {
        int tentativeToken = nextTokenNumber;
        long tentativeArrival = arrivalSequenceCounter + 1;

        Patient patient = isEmergency
                ? new EmergencyPatient(tentativeToken, name, tentativeArrival)
                : new NormalPatient(tentativeToken, name, tentativeArrival);

        nextTokenNumber++;
        arrivalSequenceCounter++;
        patientQueue.addPatient(patient);
        return patient;
    }

    public Patient displayNextPatient() throws EmptyQueueException {
        return patientQueue.peekNextPatient();
    }

    public Patient callNextPatientForConsultation() throws EmptyQueueException {
        Patient nextPatient = patientQueue.callNextPatient();
        this.currentConsultation = nextPatient;
        return nextPatient;
    }

    public List<Patient> getWaitingPatientList() {
        return patientQueue.getWaitingPatients();
    }

    public int getNextTokenNumber() {
        return nextTokenNumber;
    }

    public Patient getCurrentConsultation() {
        return currentConsultation;
    }

    public void reset() {
        patientQueue.clear();
        nextTokenNumber = INITIAL_TOKEN_NUMBER;
        arrivalSequenceCounter = 0;
        currentConsultation = null;
    }
}`,
  },
  {
    id: 'main-frame',
    fileName: 'MainFrame.java',
    className: 'MainFrame',
    oopConcept: 'Controller & Swing GUI Integration',
    summary:
      'Swing frame connecting interactive controls to HospitalManagement while catching InvalidPatientException and EmptyQueueException gracefully.',
    code: `import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;
import java.util.List;

public class MainFrame extends JFrame {
    private final HospitalManagement hospitalManagement;
    private final JTextField nameField;
    private final JComboBox<String> prioritySelector;
    private final JLabel nextTokenLabel;
    private final JLabel activeConsultationLabel;
    private final JTable queueTable;
    private final DefaultTableModel tableModel;
    private final JTextArea eventLogArea;

    public MainFrame() {
        this.hospitalManagement = new HospitalManagement();

        setTitle("Hospital Patient Queue Management Simulator");
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setSize(960, 640);
        setLayout(new BorderLayout(12, 12));

        // Top Registration & Action Bar
        JPanel topPanel = new JPanel(new FlowLayout(FlowLayout.LEFT, 10, 10));
        nameField = new JTextField(18);
        prioritySelector = new JComboBox<>(new String[]{"Normal", "Emergency"});
        nextTokenLabel = new JLabel("Next Token: #101");

        JButton registerBtn = new JButton("Register Patient");
        JButton displayNextBtn = new JButton("Display Next Patient");
        JButton callNextBtn = new JButton("Call Next Patient");
        JButton refreshQueueBtn = new JButton("Display Waiting Queue");
        JButton demoBtn = new JButton("Run 6-Step Demo");
        JButton resetBtn = new JButton("Reset");

        topPanel.add(new JLabel("Patient Name:"));
        topPanel.add(nameField);
        topPanel.add(new JLabel("Priority:"));
        topPanel.add(prioritySelector);
        topPanel.add(registerBtn);
        topPanel.add(displayNextBtn);
        topPanel.add(callNextBtn);
        topPanel.add(refreshQueueBtn);
        topPanel.add(demoBtn);
        topPanel.add(resetBtn);
        topPanel.add(nextTokenLabel);

        // Waiting Queue Table
        String[] columns = {"Position", "Token", "Patient Name", "Priority", "Arrival Order"};
        tableModel = new DefaultTableModel(columns, 0);
        queueTable = new JTable(tableModel);

        // Bottom Consultation & Log Area
        activeConsultationLabel = new JLabel("Active Consultation: None");
        eventLogArea = new JTextArea(6, 60);
        eventLogArea.setEditable(false);

        JPanel bottomPanel = new JPanel(new BorderLayout(8, 8));
        bottomPanel.add(activeConsultationLabel, BorderLayout.NORTH);
        bottomPanel.add(new JScrollPane(eventLogArea), BorderLayout.CENTER);

        add(topPanel, BorderLayout.NORTH);
        add(new JScrollPane(queueTable), BorderLayout.CENTER);
        add(bottomPanel, BorderLayout.SOUTH);

        // Wire Action Listeners with Domain Exception Handling
        registerBtn.addActionListener(e -> onRegisterPatient());
        displayNextBtn.addActionListener(e -> onDisplayNextPatient());
        callNextBtn.addActionListener(e -> onCallNextPatient());
        refreshQueueBtn.addActionListener(e -> refreshQueueTable());
        demoBtn.addActionListener(e -> runSixStepDemo());
        resetBtn.addActionListener(e -> onReset());
    }

    private void onRegisterPatient() {
        String name = nameField.getText();
        boolean isEmergency = "Emergency".equals(prioritySelector.getSelectedItem());
        try {
            Patient patient = hospitalManagement.registerPatient(name, isEmergency);
            nameField.setText("");
            refreshQueueTable();
            appendLog("Registered " + patient);
        } catch (InvalidPatientException ex) {
            appendLog("ERROR [InvalidPatientException]: " + ex.getMessage());
            JOptionPane.showMessageDialog(this, ex.getMessage(),
                    "InvalidPatientException", JOptionPane.WARNING_MESSAGE);
        }
    }

    private void onDisplayNextPatient() {
        try {
            Patient next = hospitalManagement.displayNextPatient();
            appendLog("Next Patient in Queue: " + next);
            JOptionPane.showMessageDialog(this, next.toString(),
                    "Next Patient", JOptionPane.INFORMATION_MESSAGE);
        } catch (EmptyQueueException ex) {
            appendLog("ERROR [EmptyQueueException]: " + ex.getMessage());
            JOptionPane.showMessageDialog(this, ex.getMessage(),
                    "EmptyQueueException", JOptionPane.ERROR_MESSAGE);
        }
    }

    private void onCallNextPatient() {
        try {
            Patient called = hospitalManagement.callNextPatientForConsultation();
            activeConsultationLabel.setText("Active Consultation: " + called);
            refreshQueueTable();
            appendLog("Called for Consultation: " + called);
        } catch (EmptyQueueException ex) {
            appendLog("ERROR [EmptyQueueException]: " + ex.getMessage());
            JOptionPane.showMessageDialog(this, ex.getMessage(),
                    "EmptyQueueException", JOptionPane.ERROR_MESSAGE);
        }
    }

    private void refreshQueueTable() {
        tableModel.setRowCount(0);
        List<Patient> waiting = hospitalManagement.getWaitingPatientList();
        for (int i = 0; i < waiting.size(); i++) {
            Patient p = waiting.get(i);
            tableModel.addRow(new Object[]{
                    i + 1,
                    p.getFormattedToken(),
                    p.getName(),
                    p.getPriorityLabel(),
                    "#" + p.getArrivalSequence()
            });
        }
        nextTokenLabel.setText("Next Token: #" + hospitalManagement.getNextTokenNumber());
    }

    private void runSixStepDemo() {
        onReset();
        try {
            hospitalManagement.registerPatient("Patient A", false);
            hospitalManagement.registerPatient("Patient B", false);
            hospitalManagement.registerPatient("Patient C", false);
            hospitalManagement.registerPatient("Patient D", true);
            refreshQueueTable();
            onCallNextPatient();
        } catch (InvalidPatientException ex) {
            appendLog("Demo Exception: " + ex.getMessage());
        }
    }

    private void onReset() {
        hospitalManagement.reset();
        activeConsultationLabel.setText("Active Consultation: None");
        refreshQueueTable();
        appendLog("Simulation reset. Token counter restored to #101.");
    }

    private void appendLog(String message) {
        eventLogArea.append(message + "\\n");
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> new MainFrame().setVisible(true));
    }
}`,
  },
  {
    id: 'exceptions',
    fileName: 'InvalidPatientException.java & EmptyQueueException.java',
    className: 'Custom Exceptions',
    oopConcept: 'Checked Exception Handling',
    summary:
      'Custom checked exceptions enforcing domain invariants for blank patient names and empty queue inspections or dispatches.',
    code: `// InvalidPatientException.java
public class InvalidPatientException extends Exception {
    public InvalidPatientException(String message) {
        super(message);
    }
}

// EmptyQueueException.java
public class EmptyQueueException extends Exception {
    public EmptyQueueException(String message) {
        super(message);
    }
}`,
  },
];
