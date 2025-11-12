import UIKit

class TodoListViewController: UIViewController {
    
    private let apiBaseUrl = "http://localhost:8080/api/todos"
    private var todos: [Todo] = []
    private var filteredTodos: [Todo] = []
    private var currentFilter: FilterType = .all
    
    private enum FilterType {
        case all
        case pending
        case completed
    }
    
    private struct Todo: Codable {
        let id: Int64
        var content: String
        var completed: Bool
        let createdAt: String
        let updatedAt: String
    }
    
    // MARK: - UI Components
    
    private let scrollView: UIScrollView = {
        let sv = UIScrollView()
        sv.translatesAutoresizingMaskIntoConstraints = false
        return sv
    }()
    
    private let contentView: UIView = {
        let view = UIView()
        view.translatesAutoresizingMaskIntoConstraints = false
        return view
    }()
    
    private let titleLabel: UILabel = {
        let label = UILabel()
        label.text = "✨ My Todos"
        label.font = .systemFont(ofSize: 32, weight: .bold)
        label.textColor = .white
        label.textAlignment = .center
        label.translatesAutoresizingMaskIntoConstraints = false
        return label
    }()
    
    private let subtitleLabel: UILabel = {
        let label = UILabel()
        label.text = "오늘 할 일을 기록하세요"
        label.font = .systemFont(ofSize: 16)
        label.textColor = .systemGray
        label.textAlignment = .center
        label.translatesAutoresizingMaskIntoConstraints = false
        return label
    }()
    
    private let statsStackView: UIStackView = {
        let sv = UIStackView()
        sv.axis = .horizontal
        sv.distribution = .fillEqually
        sv.spacing = 15
        sv.translatesAutoresizingMaskIntoConstraints = false
        return sv
    }()
    
    private let filterSegmentedControl: UISegmentedControl = {
        let items = ["전체", "진행중", "완료"]
        let sc = UISegmentedControl(items: items)
        sc.selectedSegmentIndex = 0
        sc.translatesAutoresizingMaskIntoConstraints = false
        return sc
    }()
    
    private let tableView: UITableView = {
        let tv = UITableView()
        tv.backgroundColor = .clear
        tv.separatorStyle = .none
        tv.translatesAutoresizingMaskIntoConstraints = false
        return tv
    }()
    
    private let inputTextField: UITextField = {
        let tf = UITextField()
        tf.placeholder = "할 일을 입력하세요..."
        tf.backgroundColor = UIColor(white: 0.1, alpha: 1)
        tf.textColor = .white
        tf.layer.cornerRadius = 12
        tf.leftView = UIView(frame: CGRect(x: 0, y: 0, width: 16, height: 0))
        tf.leftViewMode = .always
        tf.rightView = UIView(frame: CGRect(x: 0, y: 0, width: 16, height: 0))
        tf.rightViewMode = .always
        tf.translatesAutoresizingMaskIntoConstraints = false
        return tf
    }()
    
    private let addButton: UIButton = {
        let btn = UIButton(type: .system)
        btn.setTitle("+", for: .normal)
        btn.titleLabel?.font = .systemFont(ofSize: 24, weight: .semibold)
        btn.backgroundColor = UIColor(red: 0.39, green: 0.40, blue: 0.95, alpha: 1)
        btn.setTitleColor(.white, for: .normal)
        btn.layer.cornerRadius = 12
        btn.translatesAutoresizingMaskIntoConstraints = false
        return btn
    }()
    
    private let charCountLabel: UILabel = {
        let label = UILabel()
        label.text = "0/500"
        label.font = .systemFont(ofSize: 12)
        label.textColor = .systemGray
        label.textAlignment = .right
        label.translatesAutoresizingMaskIntoConstraints = false
        return label
    }()
    
    override func viewDidLoad() {
        super.viewDidLoad()
        setupUI()
        setupTableView()
        loadTodos()
    }
    
    private func setupUI() {
        view.backgroundColor = UIColor(red: 0.06, green: 0.09, blue: 0.16, alpha: 1)
        
        view.addSubview(scrollView)
        scrollView.addSubview(contentView)
        contentView.addSubview(titleLabel)
        contentView.addSubview(subtitleLabel)
        contentView.addSubview(statsStackView)
        contentView.addSubview(filterSegmentedControl)
        contentView.addSubview(tableView)
        view.addSubview(inputTextField)
        view.addSubview(charCountLabel)
        view.addSubview(addButton)
        
        NSLayoutConstraint.activate([
            scrollView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            scrollView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            scrollView.trailingAnchor.constraint(equalTo: view.trailingAnchor),
            scrollView.bottomAnchor.constraint(equalTo: inputTextField.topAnchor, constant: -16),
            
            contentView.topAnchor.constraint(equalTo: scrollView.topAnchor),
            contentView.leadingAnchor.constraint(equalTo: scrollView.leadingAnchor),
            contentView.trailingAnchor.constraint(equalTo: scrollView.trailingAnchor),
            contentView.bottomAnchor.constraint(equalTo: scrollView.bottomAnchor),
            contentView.widthAnchor.constraint(equalTo: scrollView.widthAnchor),
            
            titleLabel.topAnchor.constraint(equalTo: contentView.topAnchor, constant: 20),
            titleLabel.centerXAnchor.constraint(equalTo: contentView.centerXAnchor),
            
            subtitleLabel.topAnchor.constraint(equalTo: titleLabel.bottomAnchor, constant: 8),
            subtitleLabel.centerXAnchor.constraint(equalTo: contentView.centerXAnchor),
            
            statsStackView.topAnchor.constraint(equalTo: subtitleLabel.bottomAnchor, constant: 30),
            statsStackView.leadingAnchor.constraint(equalTo: contentView.leadingAnchor, constant: 20),
            statsStackView.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -20),
            
            filterSegmentedControl.topAnchor.constraint(equalTo: statsStackView.bottomAnchor, constant: 20),
            filterSegmentedControl.leadingAnchor.constraint(equalTo: contentView.leadingAnchor, constant: 20),
            filterSegmentedControl.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -20),
            
            tableView.topAnchor.constraint(equalTo: filterSegmentedControl.bottomAnchor, constant: 20),
            tableView.leadingAnchor.constraint(equalTo: contentView.leadingAnchor),
            tableView.trailingAnchor.constraint(equalTo: contentView.trailingAnchor),
            tableView.bottomAnchor.constraint(equalTo: contentView.bottomAnchor),
            tableView.heightAnchor.constraint(equalToConstant: 400),
            
            inputTextField.bottomAnchor.constraint(equalTo: charCountLabel.topAnchor, constant: -8),
            inputTextField.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 16),
            inputTextField.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -16),
            inputTextField.heightAnchor.constraint(equalToConstant: 50),
            
            charCountLabel.bottomAnchor.constraint(equalTo: addButton.topAnchor, constant: -8),
            charCountLabel.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -16),
            
            addButton.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor, constant: -16),
            addButton.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 16),
            addButton.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -16),
            addButton.heightAnchor.constraint(equalToConstant: 50),
        ])
        
        addButton.addTarget(self, action: #selector(addTodo), for: .touchUpInside)
        filterSegmentedControl.addTarget(self, action: #selector(filterChanged), for: .valueChanged)
        inputTextField.addTarget(self, action: #selector(textFieldChanged), for: .editingChanged)
        
        setupStatsView()
    }
    
    private func setupStatsView() {
        let totalView = createStatView(label: "전체", value: "0")
        let completedView = createStatView(label: "완료", value: "0")
        let pendingView = createStatView(label: "진행중", value: "0")
        
        totalView.tag = 100
        completedView.tag = 101
        pendingView.tag = 102
        
        statsStackView.addArrangedSubview(totalView)
        statsStackView.addArrangedSubview(completedView)
        statsStackView.addArrangedSubview(pendingView)
    }
    
    private func createStatView(label: String, value: String) -> UIView {
        let container = UIView()
        container.backgroundColor = UIColor(white: 0.12, alpha: 1)
        container.layer.cornerRadius = 12
        container.layer.borderWidth = 1
        container.layer.borderColor = UIColor(white: 0.3, alpha: 1).cgColor
        
        let labelView = UILabel()
        labelView.text = label
        labelView.font = .systemFont(ofSize: 12, weight: .medium)
        labelView.textColor = .systemGray
        labelView.textAlignment = .center
        
        let valueView = UILabel()
        valueView.text = value
        valueView.font = .systemFont(ofSize: 24, weight: .bold)
        valueView.textColor = UIColor(red: 0.51, green: 0.55, blue: 0.97, alpha: 1)
        valueView.textAlignment = .center
        valueView.tag = 999
        
        container.addSubview(labelView)
        container.addSubview(valueView)
        
        labelView.translatesAutoresizingMaskIntoConstraints = false
        valueView.translatesAutoresizingMaskIntoConstraints = false
        
        NSLayoutConstraint.activate([
            labelView.topAnchor.constraint(equalTo: container.topAnchor, constant: 16),
            labelView.centerXAnchor.constraint(equalTo: container.centerXAnchor),
            
            valueView.topAnchor.constraint(equalTo: labelView.bottomAnchor, constant: 4),
            valueView.centerXAnchor.constraint(equalTo: container.centerXAnchor),
            valueView.bottomAnchor.constraint(equalTo: container.bottomAnchor, constant: -16),
        ])
        
        return container
    }
    
    private func setupTableView() {
        tableView.delegate = self
        tableView.dataSource = self
        tableView.register(TodoCell.self, forCellReuseIdentifier: "TodoCell")
    }
    
    @objc private func textFieldChanged() {
        let count = inputTextField.text?.count ?? 0
        charCountLabel.text = "\(count)/500"
    }
    
    @objc private func filterChanged() {
        switch filterSegmentedControl.selectedSegmentIndex {
        case 0:
            currentFilter = .all
        case 1:
            currentFilter = .pending
        case 2:
            currentFilter = .completed
        default:
            break
        }
        applyFilter()
    }
    
    private func applyFilter() {
        switch currentFilter {
        case .all:
            filteredTodos = todos
        case .pending:
            filteredTodos = todos.filter { !$0.completed }
        case .completed:
            filteredTodos = todos.filter { $0.completed }
        }
        updateStats()
        tableView.reloadData()
    }
    
    private func updateStats() {
        let total = todos.count
        let completed = todos.filter { $0.completed }.count
        let pending = total - completed
        
        if let totalView = statsStackView.viewWithTag(100),
           let valueLabel = totalView.viewWithTag(999) as? UILabel {
            valueLabel.text = "\(total)"
        }
        
        if let completedView = statsStackView.viewWithTag(101),
           let valueLabel = completedView.viewWithTag(999) as? UILabel {
            valueLabel.text = "\(completed)"
        }
        
        if let pendingView = statsStackView.viewWithTag(102),
           let valueLabel = pendingView.viewWithTag(999) as? UILabel {
            valueLabel.text = "\(pending)"
        }
    }
    
    @objc private func addTodo() {
        guard let content = inputTextField.text?.trimmingCharacters(in: .whitespacesAndNewlines),
              !content.isEmpty else {
            showAlert(title: "알림", message: "할 일을 입력해주세요.")
            return
        }
        
        if content.count > 500 {
            showAlert(title: "알림", message: "할 일은 500자 이하로 입력해주세요.")
            return
        }
        
        createTodo(content: content)
    }
    
    private func loadTodos() {
        guard let url = URL(string: apiBaseUrl) else { return }
        
        URLSession.shared.dataTask(with: url) { [weak self] data, response, error in
            guard let self = self,
                  let data = data,
                  error == nil else {
                DispatchQueue.main.async {
                    self?.showAlert(title: "오류", message: "할 일을 불러오는데 실패했습니다.")
                }
                return
            }
            
            do {
                let todos = try JSONDecoder().decode([Todo].self, from: data)
                DispatchQueue.main.async {
                    self.todos = todos
                    self.applyFilter()
                }
            } catch {
                DispatchQueue.main.async {
                    self.showAlert(title: "오류", message: "데이터를 파싱하는데 실패했습니다.")
                }
            }
        }.resume()
    }
    
    private func createTodo(content: String) {
        guard let url = URL(string: apiBaseUrl) else { return }
        var request = URLRequest(url: url)
        request.httpMethod = "POST"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        let body = ["content": content]
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)
        
        URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
            guard let self = self,
                  let data = data,
                  error == nil else {
                DispatchQueue.main.async {
                    self?.showAlert(title: "오류", message: "할 일을 추가하는데 실패했습니다.")
                }
                return
            }
            
            do {
                let newTodo = try JSONDecoder().decode(Todo.self, from: data)
                DispatchQueue.main.async {
                    self.todos.insert(newTodo, at: 0)
                    self.inputTextField.text = ""
                    self.charCountLabel.text = "0/500"
                    self.applyFilter()
                }
            } catch {
                DispatchQueue.main.async {
                    self.showAlert(title: "오류", message: "데이터를 파싱하는데 실패했습니다.")
                }
            }
        }.resume()
    }
    
    private func toggleTodo(id: Int64) {
        guard let index = todos.firstIndex(where: { $0.id == id }) else { return }
        let todo = todos[index]
        
        guard let url = URL(string: "\(apiBaseUrl)/\(id)") else { return }
        var request = URLRequest(url: url)
        request.httpMethod = "PUT"
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        
        let body = ["completed": !todo.completed]
        request.httpBody = try? JSONSerialization.data(withJSONObject: body)
        
        URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
            guard let self = self,
                  let data = data,
                  error == nil else {
                DispatchQueue.main.async {
                    self?.showAlert(title: "오류", message: "할 일을 업데이트하는데 실패했습니다.")
                }
                return
            }
            
            do {
                let updatedTodo = try JSONDecoder().decode(Todo.self, from: data)
                DispatchQueue.main.async {
                    self.todos[index] = updatedTodo
                    self.applyFilter()
                }
            } catch {
                DispatchQueue.main.async {
                    self.showAlert(title: "오류", message: "데이터를 파싱하는데 실패했습니다.")
                }
            }
        }.resume()
    }
    
    private func deleteTodo(id: Int64) {
        guard let url = URL(string: "\(apiBaseUrl)/\(id)") else { return }
        var request = URLRequest(url: url)
        request.httpMethod = "DELETE"
        
        URLSession.shared.dataTask(with: request) { [weak self] data, response, error in
            guard let self = self, error == nil else {
                DispatchQueue.main.async {
                    self?.showAlert(title: "오류", message: "할 일을 삭제하는데 실패했습니다.")
                }
                return
            }
            
            DispatchQueue.main.async {
                self.todos.removeAll { $0.id == id }
                self.applyFilter()
            }
        }.resume()
    }
    
    private func showAlert(title: String, message: String) {
        let alert = UIAlertController(title: title, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "확인", style: .default))
        present(alert, animated: true)
    }
}

// MARK: - UITableViewDataSource & Delegate

extension TodoListViewController: UITableViewDataSource, UITableViewDelegate {
    func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int {
        return filteredTodos.count
    }
    
    func tableView(_ tableView: UITableView, cellForRowAt indexPath: IndexPath) -> UITableViewCell {
        let cell = tableView.dequeueReusableCell(withIdentifier: "TodoCell", for: indexPath) as! TodoCell
        let todo = filteredTodos[indexPath.row]
        cell.configure(with: todo)
        cell.onToggle = { [weak self] in
            self?.toggleTodo(id: todo.id)
        }
        cell.onDelete = { [weak self] in
            self?.showDeleteConfirmation(id: todo.id)
        }
        return cell
    }
    
    private func showDeleteConfirmation(id: Int64) {
        let alert = UIAlertController(title: "삭제 확인", message: "정말 삭제하시겠습니까?", preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "취소", style: .cancel))
        alert.addAction(UIAlertAction(title: "삭제", style: .destructive) { [weak self] _ in
            self?.deleteTodo(id: id)
        })
        present(alert, animated: true)
    }
}

// MARK: - TodoCell

class TodoCell: UITableViewCell {
    private let cardView: UIView = {
        let view = UIView()
        view.backgroundColor = UIColor(white: 0.12, alpha: 1)
        view.layer.cornerRadius = 16
        view.layer.borderWidth = 2
        view.layer.borderColor = UIColor(white: 0.3, alpha: 1).cgColor
        view.translatesAutoresizingMaskIntoConstraints = false
        return view
    }()
    
    private let checkbox: UIButton = {
        let btn = UIButton(type: .system)
        btn.setImage(UIImage(systemName: "circle"), for: .normal)
        btn.setImage(UIImage(systemName: "checkmark.circle.fill"), for: .selected)
        btn.tintColor = UIColor(red: 0.39, green: 0.40, blue: 0.95, alpha: 1)
        btn.translatesAutoresizingMaskIntoConstraints = false
        return btn
    }()
    
    private let contentLabel: UILabel = {
        let label = UILabel()
        label.font = .systemFont(ofSize: 16)
        label.textColor = .white
        label.numberOfLines = 0
        label.translatesAutoresizingMaskIntoConstraints = false
        return label
    }()
    
    private let deleteButton: UIButton = {
        let btn = UIButton(type: .system)
        btn.setTitle("🗑️", for: .normal)
        btn.translatesAutoresizingMaskIntoConstraints = false
        return btn
    }()
    
    var onToggle: (() -> Void)?
    var onDelete: (() -> Void)?
    
    override init(style: UITableViewCell.CellStyle, reuseIdentifier: String?) {
        super.init(style: style, reuseIdentifier: reuseIdentifier)
        setupUI()
    }
    
    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }
    
    private func setupUI() {
        backgroundColor = .clear
        selectionStyle = .none
        
        contentView.addSubview(cardView)
        cardView.addSubview(checkbox)
        cardView.addSubview(contentLabel)
        cardView.addSubview(deleteButton)
        
        NSLayoutConstraint.activate([
            cardView.topAnchor.constraint(equalTo: contentView.topAnchor, constant: 6),
            cardView.leadingAnchor.constraint(equalTo: contentView.leadingAnchor, constant: 20),
            cardView.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -20),
            cardView.bottomAnchor.constraint(equalTo: contentView.bottomAnchor, constant: -6),
            
            checkbox.leadingAnchor.constraint(equalTo: cardView.leadingAnchor, constant: 16),
            checkbox.centerYAnchor.constraint(equalTo: cardView.centerYAnchor),
            checkbox.widthAnchor.constraint(equalToConstant: 24),
            checkbox.heightAnchor.constraint(equalToConstant: 24),
            
            contentLabel.leadingAnchor.constraint(equalTo: checkbox.trailingAnchor, constant: 12),
            contentLabel.trailingAnchor.constraint(equalTo: deleteButton.leadingAnchor, constant: -12),
            contentLabel.topAnchor.constraint(equalTo: cardView.topAnchor, constant: 16),
            contentLabel.bottomAnchor.constraint(equalTo: cardView.bottomAnchor, constant: -16),
            
            deleteButton.trailingAnchor.constraint(equalTo: cardView.trailingAnchor, constant: -16),
            deleteButton.centerYAnchor.constraint(equalTo: cardView.centerYAnchor),
            deleteButton.widthAnchor.constraint(equalToConstant: 40),
            deleteButton.heightAnchor.constraint(equalToConstant: 40),
        ])
        
        checkbox.addTarget(self, action: #selector(toggleTapped), for: .touchUpInside)
        deleteButton.addTarget(self, action: #selector(deleteTapped), for: .touchUpInside)
    }
    
    func configure(with todo: TodoListViewController.Todo) {
        contentLabel.text = todo.content
        checkbox.isSelected = todo.completed
        
        if todo.completed {
            contentLabel.textColor = .systemGray
            contentLabel.attributedText = NSAttributedString(
                string: todo.content,
                attributes: [.strikethroughStyle: NSUnderlineStyle.single.rawValue]
            )
            cardView.alpha = 0.6
        } else {
            contentLabel.textColor = .white
            contentLabel.attributedText = nil
            cardView.alpha = 1.0
        }
    }
    
    @objc private func toggleTapped() {
        onToggle?()
    }
    
    @objc private func deleteTapped() {
        onDelete?()
    }
}
